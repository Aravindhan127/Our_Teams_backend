let connectedSocketId = null;

module.exports = {
  get connectedSocketId() {
    console.log("socketStatus accessed:", connectedSocketId);
    return connectedSocketId;
  },
  set connectedSocketId(id) {
    connectedSocketId = id;
    console.log("socketStatus updated:", connectedSocketId);
  }
};
