const mongoose = require('mongoose');

// MongoDB transactions are required for cross-entity state changes. If the
// deployment does not support them, fail before making any write instead of
// leaving half-applied data behind.
module.exports = async work => {
    const session = await mongoose.startSession();
    try {
        let result;
        await session.withTransaction(async () => { result = await work(session); });
        return result;
    } finally { await session.endSession(); }
};
