# 如何获取 API Key

这个应用需要两个 Key：

- DeepSeek API Key：用于整理文字
- 豆包语音识别 API Key：用于语音转文字

## 1. 获取 DeepSeek API Key

1. 打开 DeepSeek 开放平台：<https://platform.deepseek.com/>
2. 注册或登录账号。
3. 进入「API Keys」页面：<https://platform.deepseek.com/api_keys>
4. 点击「创建 API Key」。
5. 复制生成的 Key。
6. 如果账号没有余额，先充值一点点。

## 2. 获取豆包语音识别 API Key

1. 打开火山引擎控制台：<https://console.volcengine.com/>
2. 注册或登录账号。
3. 完成实名认证。
4. 进入「豆包语音」或「语音识别」服务。
5. 先开通语音识别服务。
6. 找到「API Key 管理」。
7. 点击创建 API Key。
8. 复制生成的 Key。

建议选择「录音文件识别」或「大模型语音识别」相关服务。

## 3. 在应用里填写

1. 打开声见输入法。
2. 点击右上角设置按钮。
3. 填入：
   - DeepSeek API Key
   - 豆包语音识别 API Key
4. 保持默认模型：
   - DeepSeek 模型：`deepseek-v4-flash`
   - 豆包 Resource ID：`volc.bigasr.auc_turbo`
5. 点击「保存配置」。

保存后就可以开始录音使用。

## 注意

- API Key 不要发给别人。
- 如果语音识别失败，先确认火山引擎服务已经开通。
- 如果文字整理失败，先确认 DeepSeek 账号有余额。
