FROM node:20-alpine AS build
WORKDIR /app
COPY reflectai/package*.json ./
RUN npm ci
COPY reflectai/ .
RUN npm run build

FROM nginx:alpine
COPY reflectai/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
