import firebase from "firebase";

const config = {
  apiKey: "AIzaSyAlPdhI2Pf2vO04db3c1m2Bb8Pc03pcROY",
  authDomain: "poker24-0001.firebaseapp.com",
  databaseURL: "https://poker24-0001.firebaseio.com",
  projectId: "poker24-0001",
  storageBucket: "poker24-0001.appspot.com",
  messagingSenderId: "591955948354"
};
firebase.initializeApp(config);
const database = firebase.database();

// write
// database.ref('users/' + userId).set({
//   username: name,
//   email: email,
//   profile_picture : imageUrl
// });

database
  .ref("findOut")
  .once("value")
  .then(function(snapshot) {
    const findOut = snapshot.val();
    console.log(findOut);
  });

export default database;
