# 云计算智能助手 - Cloud Brain Bot

一个基于 Angular + Java Spring Boot 的智能聊天机器人，用于指导用户学习云计算知识和答疑。

## 项目结构

```
CloudBrainBot/
├── cloud-chatbot-frontend/     # Angular前端项目
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   │   └── chat/       # 聊天组件
│   │   │   └── app.component.ts
│   │   ├── styles.scss
│   │   └── index.html
│   ├── package.json
│   └── angular.json
│
└── cloud-chatbot-backend/      # Java后端项目
    ├── src/main/java/com/cloudbot/
    │   ├── controller/         # REST API控制器
    │   ├── service/            # AI聊天服务
    │   ├── config/             # 配置类
    │   └── dto/                # 数据传输对象
    ├── src/main/resources/
    │   └── application.yml     # 配置文件（含API密钥配置）
    └── pom.xml
```

## 功能特性

1. **标准聊天界面** - 包含用户输入框、发送按钮、对话展示区
2. **AI模型集成** - 支持 DeepSeek 和 OpenAI 大模型
3. **Markdown支持** - AI回复内容支持Markdown格式显示
4. **无数据库** - 不保存对话历史，纯实时交互
5. **跨域支持** - 前后端分离，支持CORS

## 启动步骤

### 1. 配置AI模型API密钥

编辑后端配置文件：
```yaml
# cloud-chatbot-backend/src/main/resources/application.yml

ai:
  model:
    # 选择使用的模型提供商: deepseek 或 openai
    provider: deepseek
    
    # DeepSeek配置 - 请在此处填写您的API密钥
    api-key: sk-your-deepseek-api-key-here
    api-url: https://api.deepseek.com/v1/chat/completions
    model: deepseek-chat
    
    # OpenAI配置（备用）- 请在此处填写您的API密钥
    openai-api-key: sk-your-openai-api-key-here
    openai-api-url: https://api.openai.com/v1/chat/completions
    openai-model: gpt-3.5-turbo
```

### 2. 启动后端服务

**前提条件：**
- Java 17 或更高版本
- Maven 3.6+

```bash
# 进入后端目录
cd cloud-chatbot-backend

# 编译项目
mvn clean install -DskipTests

# 启动服务（默认端口8080）
java -jar target/cloud-chatbot-backend-1.0.0.jar
```

后端服务启动后，访问 http://localhost:8080/api/health 验证是否正常运行。

### 3. 启动前端服务

**前提条件：**
- Node.js 18+ 
- npm 9+

```bash
# 进入前端目录
cd cloud-chatbot-frontend

# 安装依赖
npm install

# 启动开发服务器（默认端口4200）
npm start
```

前端启动后，访问 http://localhost:4200 即可使用。

## 验证功能

### 1. 验证后端服务

```bash
# 测试健康检查接口
curl http://localhost:8080/api/health

# 预期返回: Service is running
```

### 2. 验证AI对话接口

```bash
# 测试聊天接口（需要配置好API密钥）
curl -X POST http://localhost:8080/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message":"什么是Docker？"}'
```

### 3. 验证前端页面

1. 打开浏览器访问 http://localhost:4200
2. 应该看到欢迎页面，显示"欢迎使用云计算智能助手"
3. 在输入框中输入问题，如"什么是AWS EC2？"
4. 点击发送按钮或按Enter键
5. 等待AI回复，回复内容应支持Markdown格式

## 技术栈

### 前端
- **Angular 17** - 前端框架
- **TypeScript** - 编程语言
- **SCSS** - 样式预处理器
- **marked** - Markdown解析器

### 后端
- **Spring Boot 3.2** - 后端框架
- **Java 17** - 编程语言
- **WebClient** - HTTP客户端
- **Maven** - 构建工具

### AI模型
- **DeepSeek** - 默认模型（推荐）
- **OpenAI GPT** - 备用模型

## API接口

### POST /api/chat
发送消息给AI助手

**请求体：**
```json
{
  "message": "什么是Kubernetes？"
}
```

**响应：**
```json
{
  "content": "Kubernetes是一个开源的容器编排平台..."
}
```

### GET /api/health
健康检查接口

**响应：**
```
Service is running
```

## 常见问题

### Q: 如何获取DeepSeek API密钥？
A: 访问 https://platform.deepseek.com/ 注册账号并创建API密钥。

### Q: 如何获取OpenAI API密钥？
A: 访问 https://platform.openai.com/ 注册账号并创建API密钥。

### Q: 前端无法连接后端？
A: 检查：
1. 后端服务是否已启动（端口8080）
2. 浏览器控制台是否有CORS错误
3. 后端CorsConfig是否正确配置

### Q: AI回复显示"API密钥未配置"？
A: 检查 application.yml 中的 `ai.model.api-key` 是否已填写正确的API密钥。

## 开发说明

### 添加新的AI模型支持

1. 在 `AiModelConfig.java` 中添加新模型的配置属性
2. 在 `AiChatService.java` 中添加新的调用方法
3. 在 `application.yml` 中添加相应的配置

### 修改系统提示词

编辑 `AiChatService.java` 中的 `SYSTEM_PROMPT` 常量，可以自定义AI助手的行为和专长领域。

## 许可证

MIT License
