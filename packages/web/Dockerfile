FROM node:20-alpine AS build

WORKDIR /app

COPY packages/web/package.json packages/web/package-lock.json ./packages/web/
RUN npm --prefix packages/web install --no-audit --no-fund

COPY packages/web ./packages/web
ARG VITE_API_URL=http://localhost:4000
ENV VITE_API_URL=$VITE_API_URL
RUN npm --prefix packages/web run build

FROM nginx:alpine
COPY packages/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/packages/web/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
