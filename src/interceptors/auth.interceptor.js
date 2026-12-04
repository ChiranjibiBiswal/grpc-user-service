const grpc = require("@grpc/grpc-js");

function authInterceptor(options, nextCall) {
  const requester = {
    start: (metadata, listener, next) => {
      metadata.add("authorization", "Bearer my-secret-token");
      next(metadata, listener);
    },
  };

  return new grpc.InterceptingCall(nextCall(options), requester);
}

module.exports = authInterceptor;