# ---------- build ----------
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# restore
COPY server/server.csproj server/
# COPY Directory.Packages.props ./     # uncomment if you have it
# COPY NuGet.config ./                 # uncomment if you have it
RUN dotnet restore server/server.csproj

# publish
COPY server/ server/
RUN dotnet publish server/server.csproj -c Release -o /app/publish --no-restore

# ---------- runtime ----------
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
COPY --from=build /app/publish .

# Kestrel is already bound to 0.0.0.0:5000 in your appsettings; do not override it.
EXPOSE 5000

# IMPORTANT: set this to your actual published DLL name if it's NOT exactly "server.dll".
ENTRYPOINT ["dotnet", "server.dll"]
