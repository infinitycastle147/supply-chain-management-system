export interface WareHouse {
  id: string;
  name: string;
  address: string;
  pincode: string;
  manager_id: string;
  status: string;
  product_ids: string[];
  quantities: string[];
  higherLimits: number[];
  lowerLimits: number[];
}

export type WareHouseAddRequest = Omit<WareHouse, "id">;
export type WareHouseUpdateRequest = WareHouseAddRequest;
