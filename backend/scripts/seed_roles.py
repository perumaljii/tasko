
from sqlalchemy import select

from app.core.database import SessionLocal
from app.models.role import Role


DEFAULT_ROLES = [
    {
        "name": "Admin",
        "description": "Can manage workspace settings and members.",
    },
    {
        "name": "Member",
        "description": "Can participate in workspace projects and tasks.",
    },
    {
        "name": "Viewer",
        "description": "Can view workspace content.",
    },
]


def seed_roles() -> None:
    with SessionLocal() as db:
        try:
            for role_data in DEFAULT_ROLES:
                existing_role = db.scalar(
                    select(Role).where(
                        Role.name == role_data["name"]
                    )
                )

                if existing_role is None:
                    db.add(Role(**role_data))
                    print(f"Created role: {role_data['name']}")
                else:
                    print(f"Already exists: {role_data['name']}")

            db.commit()

        except Exception:
            db.rollback()
            raise

    print("Role seeding completed.")


if __name__ == "__main__":
    seed_roles()
