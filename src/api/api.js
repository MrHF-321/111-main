import request from './request'

export default {
  getMenu(params) {
    return request({
      url: '/api/permission/getMenu',
      method: 'post',
      data: params,
    })
  },
}
