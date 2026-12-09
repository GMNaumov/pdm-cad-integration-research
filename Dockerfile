FROM node:22-alpine AS ui
WORKDIR /ui
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS service
WORKDIR /src
COPY backend/Research.csproj ./
RUN dotnet restore
COPY backend/ ./
RUN dotnet publish -c Release --no-restore -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=service /out/ ./
COPY --from=ui /ui/dist/ ./wwwroot/
ENV ResearchRoot=/research ASPNETCORE_HTTP_PORTS=8080
COPY docs/ /research/docs/
COPY links/ /research/links/
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "Research.dll"]
