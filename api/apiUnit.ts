import { api } from "../libray/axios";
import { API_ROUTE } from "../const/apiRouter";

/** Các trường sửa được của căn; chỉ gửi những trường có thay đổi */
export interface UnitUpdates {
  layer2?: string;
  layer3?: string;
  status_unit?: string;
}

export const updateUnit = (projectId: string, leafId: string, updates: UnitUpdates) =>
  api.put(
    API_ROUTE.EDIT_DETAILE_HOME.replace("{project_id}", projectId).replace("{leaf_id}", leafId),
    { updates }
  );

/** Máy chủ chỉ cho sửa mô tả; muốn thay ảnh thì xoá ảnh cũ rồi thêm ảnh mới */
export const updatePhotoDescription = (projectId: string, mediaId: string, description: string) =>
  api.put(
    API_ROUTE.UPDATE_MEDIA_DETAILS.replace("{project_id}", projectId).replace("{media_id}", mediaId),
    { description_vi: description }
  );

export const deletePhoto = (projectId: string, mediaId: string) =>
  api.delete(API_ROUTE.DELETE_MEDIA.replace("{project_id}", projectId).replace("{media_id}", mediaId));
