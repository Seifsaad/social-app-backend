import {GraphQLObjectType, GraphQLSchema, GraphQLString} from "graphql/type";
import {createHandler} from "graphql-http/lib/use/express";
import {GQLUserType} from "../app/user/graphql/user.type";
import {userResolver} from "../app/user/graphql/user.resolver";

const query = new GraphQLObjectType({
    name: "RootQuery",
    fields: {
        user: {
            type: GQLUserType,
            args: {id: {type: GraphQLString}},
            resolve: userResolver
        }
    }
})
const schema = new GraphQLSchema({
    query: query
})

export const GQLHandler = createHandler({schema})