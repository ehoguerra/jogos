FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY server.js contas.js index.html celular.css manifest.webmanifest sw.js ./
COPY js ./js
COPY vendor ./vendor
COPY fonts ./fonts
COPY icones ./icones
# contas e ranking ficam em /dados: monte um volume aqui para não perder nas atualizações
RUN mkdir /dados && chown node:node /dados
ENV PORT=8080 DADOS=/dados NODE_NO_WARNINGS=1
EXPOSE 8080
USER node
HEALTHCHECK CMD wget -qO- http://localhost:8080/api/ping || exit 1
CMD ["node", "server.js"]
