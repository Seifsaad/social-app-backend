import {GraphQLObjectType, GraphQLSchema} from "graphql/type/index";
import {createHandler} from "graphql-http/lib/use/express";
import {GQLUserType} from "./app/user/graphql/user.type";
import {userResolver} from "./app/user/graphql/user.resolver";

const query = new GraphQLObjectType({
    name: "RootQuery",
    fields: {
        user: {
            type:GQLUserType,
            resolve: userResolver
        }
    }
})
const schema = new GraphQLSchema({
    query: query
})

export const GQLHandler  = createHandler({schema})