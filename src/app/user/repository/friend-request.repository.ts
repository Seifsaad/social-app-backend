import {AbstractRepository} from "../../../lib/db/abstract.repository";
import {IFriendRequests} from "../interface/request.interface";
import {FriendRequest} from "../model/request.model";

export class FriendRequestRepository extends AbstractRepository<IFriendRequests>{
    constructor() {
        super(FriendRequest);
    }
}