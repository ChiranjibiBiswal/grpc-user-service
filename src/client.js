const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const authInterceptor = require("./interceptors/client-auth.interceptor");

const packageDefinition = protoLoader.loadSync("proto/user.proto", {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const userProto = grpc.loadPackageDefinition(packageDefinition).user;

const client = new userProto.UserService(
  "localhost:50051",
  grpc.credentials.createInsecure(),
  {
    interceptors: [authInterceptor],
  }
);

// const deadline = new Date(Date.now() + 3000);

// CREATE
// client.createUser(
//   { name: "Alice", email: "alice@example.com" },
//   (err, response) => {
//     if (err) return console.error(err);
//     console.log("Created:", response);

//     // GET
//     client.getUser({ id: response.id }, { deadline }, (err, user) => {
//       if (err) {
//         console.error("Error:", err.message);
//         console.error("Error code:", err.code);
//         return;
//       };
//       console.log("Fetched:", user);

//       // UPDATE
//       client.updateUser(
//         { id: user.id, name: "Alice Smith", email: "alice.smith@example.com" },
//         (err, updatedUser) => {
//           if (err) return console.error(err);
//           console.log("Updated:", updatedUser);

//           // DELETE
//           client.deleteUser({ id: updatedUser.id }, (err, result) => {
//             if (err) return console.error(err);
//             console.log("Deleted:", result);

//             client.close();
//           });
//         }
//       );
//     });
//   }
// );

// const call = client.getUser({ id: 1 }, (err, user) => {
//   if (err) {
//     console.error("RPC Error:", err.message);
//     return;
//   }

//   console.log("Fetched:", user);
// });

// setTimeout(() => {
//   console.log("Cancelling the request...");
//   call.cancel();
// }, 3000);

// const call = client.getAllUsers({});

// call.on("data", (user) => {
//   console.log("Received user:", user);
// });

// call.on("end", () => {
//   console.log("Streaming completed.");
// });

// call.on("error", (err) => {
//   console.error("Streaming error:", err);
// });

const call = client.bulkCreateUsers((error, response) => {
  if (error) {
    console.error("Error:", error.message);
    return;
  }

  console.log("Bulk creation completed!");
  console.log("Total users:", response.total_created);
  console.log("Users:", response.users);

  client.close();
});

call.write({
  name: "Alice",
  email: "alice@example.com",
});

call.write({
  name: "Bob",
  email: "bob@example.com",
});

call.write({
  name: "Charlie",
  email: "charlie@example.com",
});

call.end();