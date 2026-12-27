// Microsoft Store용 설정: 파트너 센터 > 제품 관리 > 제품 ID의 세 값을 환경 변수로 받습니다
const need = k => { const v = (process.env[k] || '').trim(); if (!v) throw Error(k + ' 값이 필요해요'); return v; };
module.exports = { extends: './electron-builder.yml', appx: { identityName: need('STORE_IDENTITY_NAME'), publisher: need('STORE_PUBLISHER'), publisherDisplayName: need('STORE_PUBLISHER_NAME') } };
