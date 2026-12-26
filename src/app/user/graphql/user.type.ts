import {GraphQLBoolean, GraphQLID, GraphQLInt, GraphQLObjectType, GraphQLString} from "graphql/type/index";

export const GQLUserType = new GraphQLObjectType({
    name: "UserQuery",
    fields: {
        id: {type: GraphQLID},
        userName: {type: GraphQLString},
        email: {type: GraphQLString},
        password: {type: GraphQLString},
        age: {type: GraphQLInt},
        isVerified: {type: GraphQLBoolean}
    }
})