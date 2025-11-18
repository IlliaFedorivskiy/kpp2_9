async function inviteUserToRoom() {
    if (!this.inviteUser || !this.roomId) return;
  
    try {
      await fetch(
        `https://matrix.org/_matrix/client/r0/rooms/${this.roomId}/invite`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${this.accessToken}`
          },
          body: JSON.stringify({ user_id: this.inviteUser })
        }
      );
  
      this.inviteUser = '';
      alert("Запрошення відправлено.");
      await this.fetchRoomMembers();
  
    } catch (e) {
      console.error("Invite error:", e);
    }
  }
  
  
  async function joinRoom() {
    if (!this.joinRoomId) return;
  
    try {
      await fetch(
        `https://matrix.org/_matrix/client/r0/join/${encodeURIComponent(this.joinRoomId)}`,
        {
          method: "POST",
          headers: { "Authorization": `Bearer ${this.accessToken}` }
        }
      );
  
      this.roomId = this.joinRoomId;
      this.joinRoomId = '';
      this.messages = [];
      this.lastSyncToken = '';
  
      await this.fetchRoomsWithNames();
      this.fetchMessages();
      this.fetchRoomMembers();
  
    } catch (e) {
      console.error("Join error:", e);
    }
  }
  
  
  async function fetchRoomMembers() {
    if (!this.roomId) return;
  
    try {
      const res = await fetch(
        `https://matrix.org/_matrix/client/r0/rooms/${encodeURIComponent(this.roomId)}/joined_members`,
        {
          headers: { "Authorization": `Bearer ${this.accessToken}` }
        }
      );
  
      const data = await res.json();
  
      this.roomMembers = Object.entries(data.joined || {}).map(
        ([userId, info]) => ({
          userId,
          displayName: info.display_name || userId.split(':')[0].substring(1),
        })
      );
  
    } catch (e) {
      console.error("Fetch members error:", e);
    }
  }
  
  
  /* ------------------------  KICK USER  --------------------------- */
  
  async function kickUser(userId) {
    if (!confirm("Вигнати користувача?")) return;
  
    try {
      await fetch(
        `https://matrix.org/_matrix/client/r0/rooms/${encodeURIComponent(this.roomId)}/kick`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${this.accessToken}`
          },
          body: JSON.stringify({ user_id: userId })
        }
      );
  
      this.roomMembers = this.roomMembers.filter(m => m.userId !== userId);
      alert("Користувач вигнаний.");
  
    } catch (e) {
      console.error("Kick error:", e);
    }
  }
  