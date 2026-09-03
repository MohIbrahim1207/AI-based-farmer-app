
import sys
import os

print("Current working directory:", os.getcwd())
print("Python path:", sys.path)

print("\n--- Trying to import app.main ---")
try:
    from app.main import app
    print("[SUCCESS] Imported app.main successfully!")
    print("App title:", app.title)
except Exception as e:
    print(f"[FAILED] to import app.main:")
    print(f"  Exception type: {type(e).__name__}")
    print(f"  Exception message: {e}")
    import traceback
    print("  Traceback:\n", traceback.format_exc())
