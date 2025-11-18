async function createRoom() {
    if (!this.newRoomName.trim()) return;
  
    try {
      const res = await fetch(
        'https://matrix.org/_matrix/client/r0/createRoom',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.accessToken}`
          },
          body: JSON.stringify({
            preset: 'private_chat',
            name: this.newRoomName.trim(),
            invite: []
          })
        }
      );
  
      const data = await res.json();
  
      if (data.room_id) {
        this.newRoomId = data.room_id;
        this.roomId = data.room_id;
        this.messages = [];
        this.lastSyncToken = '';
        await this.fetchRoomsWithNames();
      }
    } catch (e) {
      console.error('Create room error:', e);
    }
  }
  
  
  async function fetchRoomsWithNames() {
    try {
      const res = await fetch(
        'https://matrix.org/_matrix/client/r0/joined_rooms',
        { headers: { 'Authorization': `Bearer ${this.accessToken}` } }
      );
  
      const data = await res.json();
  
      if (data.joined_rooms) {
        const roomPromises = data.joined_rooms.map(async roomId => {
          const nr = await fetch(
            `https://matrix.org/_matrix/client/r0/rooms/${encodeURIComponent(roomId)}/state/m.room.name`,
            { headers: { 'Authorization': `Bearer ${this.accessToken}` } }
          );
  
          const nameData = await nr.json();
  
          return {
            roomId,
            name: nameData.name || roomId
          };
        });
  
        this.rooms = await Promise.all(roomPromises);
  
        if (!this.roomId && this.rooms.length > 0) {
          this.roomId = this.rooms[0].roomId;
        }
      }
  
    } catch (e) {
      console.error('Fetch rooms error:', e);
    }
  }
  
  
  function getRoomName(roomId) {
    return this.rooms.find(r => r.roomId === roomId)?.name || roomId;
  }
  
  
  function switchRoom(roomId) {
    this.roomId = roomId;
    this.messages = [];
    this.lastSyncToken = '';
    this.fetchMessages();
    this.fetchRoomMembers();
  }
  
  
  /* -----------------------------  LEAVE ROOM  -------------------------------- */
  
  async function leaveRoom(roomId) {
    if (!confirm("Ви впевнені, що хочете покинути кімнату?")) return;
  
    try {
      const res = await fetch(
        `https://matrix.org/_matrix/client/r0/rooms/${encodeURIComponent(roomId)}/leave`,
        {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${this.accessToken}` }
        }
      );
  
      if (res.ok) {
        this.rooms = this.rooms.filter(r => r.roomId !== roomId);
  
        if (this.roomId === roomId) {
          this.roomId = '';
          this.messages = [];
          this.roomMembers = [];
        }
  
        await this.fetchRoomsWithNames();
        alert("Кімнату видалено / покинуто.");
  
      } else {
        alert("Не вдалося покинути кімнату.");
      }
  
    } catch (e) {
      console.error("Leave error:", e);
    }
  }
  