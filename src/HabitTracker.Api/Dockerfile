FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY src/HabitTracker.Api/HabitTracker.Api.csproj HabitTracker.Api/
RUN dotnet restore HabitTracker.Api/HabitTracker.Api.csproj
COPY src/HabitTracker.Api/ HabitTracker.Api/
WORKDIR /src/HabitTracker.Api
RUN dotnet publish -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "HabitTracker.Api.dll"]
