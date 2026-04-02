class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  createRoom(roomId) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, {
        id: roomId,
        users: new Map(),
        files: [{ name: 'Main.java', content: '// Welcome to Collaborative Editor!\n// Start coding together...' }],
        language: 'java',
        messages: []
      });
    }
    return this.rooms.get(roomId);
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  addUserToRoom(roomId, user) {
    const room = this.createRoom(roomId);
    room.users.set(user.id, user);
    return room;
  }

  removeUserFromRoom(roomId, userId) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.users.delete(userId);
      if (room.users.size === 0) {
        this.rooms.delete(roomId);
      }
    }
    return room;
  }

  updateRoomFiles(roomId, files, language) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.files = files;
      room.language = language;
    }
    return room;
  }

  // Backward compatibility
  updateRoomCode(roomId, code, language) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.files = [{ name: room.files[0]?.name || 'main.txt', content: code }];
      room.language = language;
    }
    return room;
  }

  addMessageToRoom(roomId, message) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.messages.push(message);
      // Keep only last 50 messages
      if (room.messages.length > 50) {
        room.messages.shift();
      }
    }
    return room;
  }

  getRoomUsers(roomId) {
    const room = this.rooms.get(roomId);
    return room ? Array.from(room.users.values()) : [];
  }
}

module.exports = new RoomManager();
