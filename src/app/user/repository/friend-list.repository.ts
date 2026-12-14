import {AbstractRepository} from "../../../lib/db/abstract.repository";
import {IFriendList} from "../interface/friend-list.interface";
import {FriendList} from "../model/friend-lst.model";

export class FriendListRepository extends AbstractRepository<IFriendList>{
    constructor() {
        super(FriendList);
    }
}