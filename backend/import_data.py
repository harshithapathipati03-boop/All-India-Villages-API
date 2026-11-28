import sqlite3
import os
import pandas as pd

DB_PATH = r"D:\All-India-Villages-API\backend\dev.db"
FOLDER_PATH = r"D:\dataset"

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()


def get_or_create(table, name, parent_field=None, parent_id=None):
    if parent_field:
        cursor.execute(f"SELECT id FROM {table} WHERE name=? AND {parent_field}=?", (name, parent_id))
    else:
        cursor.execute(f"SELECT id FROM {table} WHERE name=?", (name,))
    
    row = cursor.fetchone()
    if row:
        return row[0]

    if parent_field:
        cursor.execute(f"INSERT INTO {table} (name, {parent_field}) VALUES (?, ?)", (name, parent_id))
    else:
        cursor.execute(f"INSERT INTO {table} (name) VALUES (?)", (name,))
    
    return cursor.lastrowid


for file in os.listdir(FOLDER_PATH):
    if not file.endswith(".xls"):
        continue

    path = os.path.join(FOLDER_PATH, file)
    print("Processing:", file)

    try:
        df = pd.read_excel(path, header=None)
    except:
        print("❌ Cannot read:", file)
        continue

    state_name = file.split("_")[-1].replace(".xls", "").replace("_", " ")
    state_id = get_or_create("State", state_name)

    for _, row in df.iterrows():
        try:
            values = [str(v).strip() for v in row if str(v).strip() != "nan"]

            # we expect at least district, subdistrict, village
            if len(values) < 3:
                continue

            district = values[0]
            subdistrict = values[1]
            village = values[-1]

            d_id = get_or_create("District", district, "stateId", state_id)
            s_id = get_or_create("Subdistrict", subdistrict, "districtId", d_id)
            get_or_create("Village", village, "subdistrictId", s_id)

        except:
            continue


conn.commit()
conn.close()

print("✅ REAL DATA INSERTED")