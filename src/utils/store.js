const store = {
  data: {
    channelId: null,
    mainMessageId: null,
    commentaryMessageId: null,
    commentaries: new Map(),
    commentaryBuffer: [],
  },

  getChannelId() {
    return this.data.channelId;
  },

  setChannelId(id) {
    this.data.channelId = id;
  },

  getMainMessageId() {
    return this.data.mainMessageId;
  },

  setMainMessageId(id) {
    this.data.mainMessageId = id;
  },

  getCommentaryMessageId() {
    return this.data.commentaryMessageId;
  },

  setCommentaryMessageId(id) {
    this.data.commentaryMessageId = id;
  },

  hasCommentary(key) {
    return this.data.commentaries.has(key);
  },

  trackCommentary(key) {
    this.data.commentaries.set(key, true);
  },

  addCommentaries(commentaries) {
    this.data.commentaryBuffer.push(...commentaries);
  },

  getAllCommentaries() {
    return this.data.commentaryBuffer;
  },

  reset() {
    this.data.channelId = null;
    this.data.mainMessageId = null;
    this.data.commentaryMessageId = null;
    this.data.commentaries.clear();
    this.data.commentaryBuffer = [];
  },
};

module.exports = store;