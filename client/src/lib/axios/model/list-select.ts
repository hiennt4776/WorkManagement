import {Page, SearchParameter} from "@/lib/axios/model/pagination";

export interface ListSelect {
  id: number
  name: string
  value: string
  createDate: string
  updateDate: string
  delete?: boolean
}

export interface ListSelectPage extends Page<ListSelect> {

}

export interface ListSelectSearchParameter extends SearchParameter {
}

export interface ListSelectCreation {
  name: string
}
