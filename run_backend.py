import sys
from pathlib import Path
import uvicorn

root = Path(__file__).resolve().parent
sys.path.insert(0, str(root))

if __name__ == "__main__":
    uvicorn.run("backend.app.main:app", host="127.0.0.1", port=8000, reload=False)
