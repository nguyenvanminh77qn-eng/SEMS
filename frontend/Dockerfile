FROM node:20-alpine
WORKDIR /app

COPY server.js ./
COPY css ./css
COPY images ./images
COPY js ./js
COPY pages ./pages

EXPOSE 5501
CMD ["node", "server.js"]
