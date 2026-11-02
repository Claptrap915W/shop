# WORKED 骨架：對應 shop checklist P8。教學重點是「clean clone 就能跑」，
# 不是效能調校，所以刻意保持簡單。
FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV PYTHONUNBUFFERED=1

EXPOSE 8000

CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
