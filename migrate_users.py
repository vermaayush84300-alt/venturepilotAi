import sqlite3

conn = sqlite3.connect(r'C:\Users\Desktop\startup\venturepilot.db')
cursor = conn.cursor()

columns = [
    ('hashed_password', "VARCHAR(255) DEFAULT ''"),
    ('theme', "VARCHAR(20) DEFAULT 'light'"),
    ('default_currency', "VARCHAR(10) DEFAULT 'USD'"),
    ('default_country', "VARCHAR(100) DEFAULT 'United States'"),
    ('notifications_enabled', "BOOLEAN DEFAULT 1")
]

for col, defn in columns:
    try:
        cursor.execute(f"ALTER TABLE users ADD COLUMN {col} {defn}")
        print(f"Added {col}")
    except Exception as e:
        print(f"{col}: {e}")

conn.commit()
conn.close()
print("Migration completed.")
