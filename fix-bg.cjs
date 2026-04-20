const fs = require('fs');
const path = require('path');

const files = [
  'src/views/alarmAduit/alarmAduit/index.vue',
  'src/views/alarmAduit/controlSystemSettings/index.vue',
  'src/views/alarmAduit/alarmSettings/index.vue',
  'src/views/alarmData/alarmLayAside/index.vue',
  'src/views/alarmData/historyAlarm/index.vue',
  'src/views/alarmData/realTimeAlarm/index.vue',
  'src/views/alarmData/realTimeAlarmLedger/index.vue',
  'src/views/alarmData/alarmLedger/index.vue',
  'src/views/alarmData/goAlarm/index.vue',
  'src/views/realTimeData/configManage/index.vue',
  'src/views/realTimeData/remindConfig/index.vue',
  'src/views/realTimeData/classificationManage/index.vue',
  'src/views/realTimeData/detailsView/index.vue',
  'src/views/realTimeData/manage/index.vue',
  'src/views/home/home.vue'
];

files.forEach(file => {
  const fullPath = path.join('c:/Users/INROAD/Desktop/vue/vue-bishe', file);
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf-8');
    // replace background: #ffffff; and background-color: #ffffff;
    content = content.replace(/background(-color)?:\s*#ffffff;/g, 'background$1: var(--content-bg, #ffffff);');
    content = content.replace(/background(-color)?:\s*#fff;/g, 'background$1: var(--content-bg, #fff);');
    content = content.replace(/background(-color)?:\s*#f9f9f9;/g, 'background$1: var(--header-color, #f9f9f9);');
    content = content.replace(/background(-color)?:\s*#f5f7fa;/g, 'background$1: var(--background-color, #f5f7fa);');
    fs.writeFileSync(fullPath, content, 'utf-8');
    console.log('Fixed', file);
  } else {
    console.log('Not found', file);
  }
});
