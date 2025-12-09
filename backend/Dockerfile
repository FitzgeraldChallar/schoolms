# Use an official Python image
FROM python:3.11-slim

# Prevent Python from writing .pyc files and enable unbuffered logs
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Set work directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y netcat-traditional && apt-get clean

# Install dependencies
COPY requirements.txt /app/
RUN pip install --upgrade pip && pip install -r requirements.txt

# Copy project files
COPY . /app/

# Wait for DB, run migrations, then start server
CMD ["sh", "-c", "\
    echo '⏳ Waiting for database...'; \
    while ! nc -z $DB_HOST $DB_PORT; do sleep 1; done; \
    echo '✅ Database ready! Running migrations...'; \
    python manage.py makemigrations --noinput; \
    python manage.py migrate --noinput; \
    echo '🚀 Starting Django server...'; \
    python manage.py runserver 0.0.0.0:8000 \
    "]

