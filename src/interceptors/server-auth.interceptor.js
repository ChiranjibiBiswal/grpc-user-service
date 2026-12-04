const grpc = require("@grpc/grpc-js");

function serverAuthInterceptor(methodDescriptor, call) {
  const token = call.metadata.get("authorization")[0];

  if (token !== "Bearer my-secret-token") {
    throw {
        code: grpc.status.UNAUTHENTICATED,
        message: "Invalid authentication token",
    }
  }

  return call;
}

module.exports = serverAuthInterceptor;