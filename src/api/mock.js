import Mock from 'mockjs'

Mock.mock(/\/api\/login/, 'post', (config) => {
  const { username, password } = JSON.parse(config.body)
  if (username === 'admin' && password === 'admin') {
    return {
      code: 200,
      message: '登录成功',
      data: {
        token: 'admin',
      },
    }
  }
  return {
    code: 400,
  }
})
