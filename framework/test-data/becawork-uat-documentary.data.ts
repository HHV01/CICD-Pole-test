import { UAT_PORTAL_URLS, getHomeAuthCredentials } from './becawork-uat-home.data';

export { getHomeAuthCredentials };

export const UAT_DOCUMENTARY_URLS = {
  home: `${UAT_PORTAL_URLS.documentary}/documentary`,
  incomingCreate: `${UAT_PORTAL_URLS.documentary}/documentary/incoming/incomingcreate`,
  incomingSolving: `${UAT_PORTAL_URLS.documentary}/documentary/incoming/incomingsolving`,
  incomingSolved: `${UAT_PORTAL_URLS.documentary}/documentary/incoming/incomingsolved`,
  incomingSaved: `${UAT_PORTAL_URLS.documentary}/documentary/incoming/incomingsaved`,
  incomingShared: `${UAT_PORTAL_URLS.documentary}/documentary/incoming/incomingshared`,
  incomingFollowing: `${UAT_PORTAL_URLS.documentary}/documentary/incoming/incomingfollowing`,
  incomingAll: `${UAT_PORTAL_URLS.documentary}/documentary/incoming/incomingall`,
  outcomingCreate: `${UAT_PORTAL_URLS.documentary}/documentary/outcoming/outcomingcreate`,
  outcomingAll: `${UAT_PORTAL_URLS.documentary}/documentary/outcoming/outcomingall`,
  reportIncoming: `${UAT_PORTAL_URLS.documentary}/documentary/report/reportincoming`,
  reportOutcoming: `${UAT_PORTAL_URLS.documentary}/documentary/report/reportoutcoming`,
} as const;

export const UAT_DOCUMENTARY_COLUMNS = {
  incomingList: ['Tên sổ đến', 'Ngày đến', 'Số văn bản', 'Trích yếu', 'Nơi gửi', 'Tình trạng', 'Ý kiến người gửi'] as const,
  incomingAll: ['Tên sổ đến', 'Ngày đến', 'Số văn bản', 'Trích yếu', 'Nơi gửi', 'Tình trạng', 'Hạn hoàn tất'] as const,
  reportIncoming: ['Tên sổ đến', 'Số văn bản', 'Trích yếu', 'Nơi gửi', 'Tình trạng', 'Hạn hoàn tất', 'Ngày tạo'] as const,
} as const;

