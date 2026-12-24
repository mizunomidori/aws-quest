FROM python:3.12-slim
WORKDIR /app
COPY app.py ./
COPY static ./static
ENV HOST=0.0.0.0 PORT=8768 DATA_DIR=/app/data
EXPOSE 8768
CMD ["python", "app.py"]
