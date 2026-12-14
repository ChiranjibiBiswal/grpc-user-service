const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const serverAuthInterceptor = require("./interceptors/server-auth.interceptor");

const packageDefinition = protoLoader.loadSync("proto/user.proto", {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const userProto = grpc.loadPackageDefinition(packageDefinition).user;

let users = [
  { id: 1, name: "Chiranjibi", email: "chiranjibi@example.com" },
  { id: 2, name: "John", email: "john@example.com" },
];

let nextId = 3;

// CREATE USER
function createUser(call, callback) {
  const user = {
    id: nextId++,
    name: call.request.name,
    email: call.request.email,
  };

  users.push(user);
  callback(null, user);
}

// GET USER
function getUser(call, callback) {

  console.log("Request received");

  const timer = setTimeout(() => {
      const user = users.find((u) => u.id === call.request.id);

    if (!user) {
      return callback({
        code: grpc.status.NOT_FOUND,
        message: "User not found",
      });
    }

    callback(null, user);
  }, 5000);

  call.on("cancelled", () => {
    console.log("Request cancelled by the client");

    clearTimeout(timer);
  })
}

// UPDATE USER
function updateUser(call, callback) {
  const user = users.find((u) => u.id === call.request.id);

  if (!user) {
    return callback({
      code: grpc.status.NOT_FOUND,
      message: "User not found",
    });
  }

  user.name = call.request.name;
  user.email = call.request.email;

  callback(null, user);
}

// DELETE USER
function deleteUser(call, callback) {
  const index = users.findIndex((u) => u.id === call.request.id);

  if (index === -1) {
    return callback({
      code: grpc.status.NOT_FOUND,
      message: "User not found",
    });
  }

  users.splice(index, 1);

  callback(null, { message: "User deleted successfully" });
}

// GETALL USERS
function getAllUsers(call) {
  console.log("Streaming users...");

  users.forEach((user, index) => {
    setTimeout(() => {
      call.write(user);

      if (index === users.length - 1) {
        call.end();
      }
    }, index * 1000);
  });
}

// bulkCreateUsers creation
function bulkCreateUsers(call, callback) {
  const createdUsers = [];

  call.on("data", (request) => {
    const user = {
      id: nextId++,
      name: request.name,
      email: request.email,
    };

    users.push(user);
    createdUsers.push(user);

    console.log("Received:", user.name);
  });

  call.on("end", () => {
    callback(null, {
      total_created: createdUsers.length,
      users: createdUsers,
    });
  });

  call.on("error", (error) => {
    console.error("Stream error:", error.message);
  });
}

// chat
function chat(call) {
  console.log("Chat connection established");

  call.on("data", (message) => {
    console.log(`User ${message.user_id}: ${message.message}`);

    call.write({
      user_id: 0,
      message: `Server received: ${message.message}`,
    });
  });

  call.on("end", () => {
    console.log("Chat connection closed");
    call.end();
  });

  call.on("error", (error) => {
    console.error("Chat error:", error.message);
  });
}

const server = new grpc.Server({
  interceptors: [serverAuthInterceptor],
});

server.addService(userProto.UserService.service, {
  createUser,
  getUser,
  updateUser,
  deleteUser,
  getAllUsers,
  bulkCreateUsers,
  chat
});

server.bindAsync(
  "localhost:50051",
  grpc.ServerCredentials.createInsecure(),
  (error, port) => {
    if (error) return console.error(error);

    console.log(`gRPC server running on port ${port}`);
  }
);