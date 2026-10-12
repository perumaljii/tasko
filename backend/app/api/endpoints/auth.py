
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from datetime import datetime, timezone
from app.core.database import get_db
from app.core.security import (
    DUMMY_PASSWORD_HASH,
    create_access_token,
    hash_password,
    password_hasher,
    verify_password,
    get_token_payload,
)
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    UserLogin,
    UserRegister,
)
from app.models.revoked_token import RevokedToken

router = APIRouter(prefix="/auth", tags=["Authentication"])



@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_user(
    payload: UserRegister,
    db: Session = Depends(get_db),
) -> AuthResponse:
    email = str(payload.email).strip().lower()

    existing_user = db.scalar(
        select(User.id).where(User.email == email)
    )

    if existing_user is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email is already registered",
        )

    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        first_name=payload.first_name,
        last_name=payload.last_name,
    )

    try:
        db.add(user)
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()

        # Handles a duplicate email inserted concurrently
        # by another registration request.
        existing_user = db.scalar(
            select(User.id).where(User.email == email)
        )

        if existing_user is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email is already registered",
            )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to register user",
        )

    access_token, expires_in = create_access_token(str(user.id))

    return AuthResponse(
        access_token=access_token,
        expires_in=expires_in,
        user=user,
    )



@router.post("/login", response_model=AuthResponse)
def login_user(
    payload: UserLogin,
    db: Session = Depends(get_db),
) -> AuthResponse:
    email = str(payload.email).strip().lower()

    user = db.scalar(
        select(User).where(User.email == email)
    )

    stored_hash = (
        user.password_hash
        if user is not None and user.password_hash
        else DUMMY_PASSWORD_HASH
    )

    password_is_valid = verify_password(
        payload.password,
        stored_hash,
    )

    if user is None or not password_is_valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive",
        )

    access_token, expires_in = create_access_token(str(user.id))

    return AuthResponse(
        access_token=access_token,
        expires_in=expires_in,
        user=user,
    )
    
    


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout_user(
    payload: dict = Depends(get_token_payload),
    db: Session = Depends(get_db),
):
    jti = payload["jti"]

    try:
        # Make repeated logout requests safe.
        if db.get(RevokedToken, jti) is not None:
            return {"message": "Successfully logged out"}

        expires_at = datetime.fromtimestamp(
            payload["exp"],
            tz=timezone.utc,
        )

        db.add(
            RevokedToken(
                jti=jti,
                expires_at=expires_at,
            )
        )
        db.commit()

    except IntegrityError:
        # Another request may have revoked this token concurrently.
        db.rollback()

        try:
            if db.get(RevokedToken, jti) is not None:
                return {"message": "Successfully logged out"}
        except SQLAlchemyError:
            db.rollback()
            raise HTTPException(
                status_code=500,
                detail="Unable to log out",
            )

        raise HTTPException(
            status_code=500,
            detail="Unable to log out",
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to log out",
        )

    return {"message": "Successfully logged out"}
