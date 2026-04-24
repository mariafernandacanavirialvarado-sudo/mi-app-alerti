const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.sendNotification = functions.https.onRequest(async (req, res) => {
  try {
    const { token, title, body } = req.body;

    await admin.messaging().send({
      token,
      notification: {
        title,
        body
      }
    });

    res.status(200).send("Notificación enviada");
  } catch (error) {
    console.error(error);
    res.status(500).send("Error enviando notificación");
  }
});
