# ============================================================
# PC Builder E-commerce - Multi-stage Dockerfile
# ============================================================

# ---- Stage 1: Build Angular Frontend ----
FROM node:22-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy package files
COPY frontend/package*.json ./

# Install dependencies
RUN npm install

# Copy frontend source
COPY frontend/ ./

# Build Angular app (output to dist/frontend/browser)
RUN npm run build

# ---- Stage 2: Build .NET Backend ----
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS backend-builder

WORKDIR /app

# Copy backend project files
COPY backend/*.csproj ./backend/
RUN dotnet restore ./backend/

# Copy backend source
COPY backend/ ./backend/

# Copy Angular build output to wwwroot
COPY --from=frontend-builder /app/frontend/dist/frontend/browser ./backend/wwwroot

# Publish backend
RUN dotnet publish ./backend/ -c Release -o /app/publish

# ---- Stage 3: Runtime ----
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime

WORKDIR /app

# Copy published app
COPY --from=backend-builder /app/publish .

# Create non-root user
RUN adduser -u 1000 --disabled-password --gecos "" appuser && chown -R appuser /app
USER appuser

# Expose port (cloud providers use PORT env var, default 8080)
EXPOSE 8080

# Run the app
ENTRYPOINT ["dotnet", "PCBuilder.API.dll"]