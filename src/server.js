const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");

const packageDefinition = protoLoader.loadSync(
  "proto/user.proto",
  {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  }
);

const userProto = grpc.loadPackageDefinition(packageDefinition).user;

const users = [
  {
    id: 1,
    name: "Chiranjibi",
    email: "chiranjibi@example.com",
  },
  {
    id: 2,
    name: "John",
    email: "john@example.com",
  },
];

function getUser(call, callback) {
  const user = users.find((user) => user.id === call.request.id);

  if (!user) {
    return callback({
      code: grpc.status.NOT_FOUND,
      message: "User not found",
    });
  }

  callback(null, user);
}

const server = new grpc.Server();

server.addService(userProto.UserService.service, {
  getUser,
});

server.bindAsync(
  "localhost:50051",
  grpc.ServerCredentials.createInsecure(),
  (error, port) => {
    if (error) {
      console.error(error);
      return;
    }

    console.log(`gRPC server running on port ${port}`);
  }
);