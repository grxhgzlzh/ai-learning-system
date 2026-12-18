# 后端服务镜像
FROM node:18-alpine

WORKDIR /app

# 先拷贝依赖清单，利用 Docker 层缓存
COPY package*.json ./
RUN npm install --production

# 拷贝业务代码
COPY . .

# 环境变量默认值（可被 docker-compose 覆盖）
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "src/server.js"]
