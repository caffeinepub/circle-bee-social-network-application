import Time "mo:core/Time";
import List "mo:core/List";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Int "mo:core/Int";

import Storage "blob-storage/Storage";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  include MixinStorage();

  public type Profile = {
    name : Text;
    bio : Text;
    photo : ?Storage.ExternalBlob;
    friends : [Principal];
  };

  public type FriendRequest = {
    sender : Principal;
    receiver : Principal;
    status : FriendRequestStatus;
  };

  public type FriendRequestStatus = {
    #pending;
    #accepted;
    #declined;
  };

  public type Post = {
    id : Nat;
    author : Principal;
    content : Text;
    photo : ?Storage.ExternalBlob;
    timestamp : Time.Time;
  };

  public type Comment = {
    id : Nat;
    postId : Nat;
    author : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  module Post {
    public func compare(a : Post, b : Post) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    };
  };

  module Comment {
    public func compare(a : Comment, b : Comment) : Order.Order {
      Int.compare(a.timestamp, b.timestamp);
    };
  };

  var nextPostId = 0;
  var nextCommentId = 0;

  let profiles = Map.empty<Principal, Profile>();
  let friendRequests = Map.empty<Nat, FriendRequest>();
  let posts = Map.empty<Nat, Post>();
  let comments = Map.empty<Nat, Comment>();

  let reversedPosts = Map.empty<Nat, Post>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public query ({ caller }) func getCallerUserProfile() : async Profile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profil tidak ditemukan") };
      case (?profile) { profile };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async Profile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    switch (profiles.get(user)) {
      case (null) { Runtime.trap("Profil tidak ditemukan") };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : Profile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };
    profiles.add(caller, profile);
  };

  public query ({ caller }) func getFriendRequests() : async [FriendRequest] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };
    friendRequests.values().toArray().filter(
      func(fr) {
        fr.receiver == caller and fr.status == #pending;
      }
    );
  };

  public shared ({ caller }) func sendFriendRequest(receiver : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    if (caller == receiver) {
      Runtime.trap("Tidak dapat mengirim permintaan pertemanan ke diri sendiri");
    };

    switch (profiles.get(receiver)) {
      case (null) { Runtime.trap("Akun tujuan tidak ditemukan") };
      case (_) {};
    };

    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Profil tidak ditemukan") };
      case (?profile) {
        let isFriend = profile.friends.find(func(friend) { friend == receiver });
        switch (isFriend) {
          case (?_) { Runtime.trap("Sudah berteman") };
          case (null) {};
        };
      };
    };

    let existingRequest = friendRequests.values().toArray().find(
      func(r) {
        (r.sender == caller and r.receiver == receiver and r.status == #pending) or
        (r.sender == receiver and r.receiver == caller and r.status == #pending)
      }
    );

    switch (existingRequest) {
      case (?_) { Runtime.trap("Permintaan pertemanan sudah ada") };
      case (null) {};
    };

    let newRequest = {
      sender = caller;
      receiver;
      status = #pending;
    };
    friendRequests.add(friendRequests.size(), newRequest);
  };

  public shared ({ caller }) func acceptFriendRequest(sender : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    let requestOpt = friendRequests.values().toArray().find(
      func(r) { r.sender == sender and r.receiver == caller and r.status == #pending }
    );

    switch (requestOpt) {
      case (null) { Runtime.trap("Permintaan pertemanan tidak ditemukan") };
      case (?_) {
        switch (profiles.get(sender)) {
          case (null) {};
          case (?senderProfile) {
            let senderFriendsList = List.fromArray(senderProfile.friends);
            senderFriendsList.add(caller);
            let updatedUserFriends = senderFriendsList.toArray();
            profiles.add(
              sender,
              {
                name = senderProfile.name;
                bio = senderProfile.bio;
                photo = senderProfile.photo;
                friends = updatedUserFriends;
              },
            );
          };
        };

        switch (profiles.get(caller)) {
          case (null) {};
          case (?receiverProfile) {
            let receiverFriendsList = List.fromArray(receiverProfile.friends);
            receiverFriendsList.add(sender);
            let updatedFriends = receiverFriendsList.toArray();
            profiles.add(
              caller,
              {
                name = receiverProfile.name;
                bio = receiverProfile.bio;
                photo = receiverProfile.photo;
                friends = updatedFriends;
              },
            );
          };
        };

        let updatedRequests = friendRequests.map<Nat, FriendRequest, FriendRequest>(
          func(_id, req) {
            if (req.sender == sender and req.receiver == caller and req.status == #pending) {
              {
                sender = req.sender;
                receiver = req.receiver;
                status = #accepted;
              };
            } else {
              req;
            };
          }
        );

        friendRequests.clear();
        for ((id, req) in updatedRequests.entries()) {
          friendRequests.add(id, req);
        };
      };
    };
  };

  public shared ({ caller }) func createPost(content : Text, photo : ?Storage.ExternalBlob) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    let newPost : Post = {
      id = nextPostId;
      author = caller;
      content;
      photo;
      timestamp = Time.now();
    };

    posts.add(nextPostId, newPost);
    nextPostId += 1;
    newPost.id;
  };

  public shared ({ caller }) func createComment(postId : Nat, content : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Postingan tidak ditemukan") };
      case (?_) {};
    };

    let newComment : Comment = {
      id = nextCommentId;
      postId;
      author = caller;
      content;
      timestamp = Time.now();
    };

    comments.add(nextCommentId, newComment);
    nextCommentId += 1;
    newComment.id;
  };

  public query ({ caller }) func getNewsFeed() : async [Post] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    let friends : [Principal] = switch (profiles.get(caller)) {
      case (null) { [] };
      case (?profile) { profile.friends };
    };

    let friendPosts = posts.values().toArray().filter(
      func(post) {
        friends.find(func(friend) { friend == post.author }) != null;
      }
    );

    friendPosts.sort();
  };

  public query ({ caller }) func getUserPosts(user : Principal) : async [Post] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    let userPosts = posts.values().toArray().filter(
      func(post) { post.author == user }
    );

    userPosts.sort();
  };

  public query ({ caller }) func getComments(postId : Nat) : async [Comment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    let postComments = comments.values().toArray().filter(
      func(c) { c.postId == postId }
    );

    postComments.sort();
  };

  public query ({ caller }) func getFriends() : async [Principal] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    let profile = switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Tidak ada profil") };
      case (?p) { p };
    };
    profile.friends;
  };

  public shared ({ caller }) func unfriend(friend : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Hanya pengguna terdaftar yang dapat mengakses fitur ini");
    };

    let callerProfile = switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Tidak ada profil") };
      case (?p) { p };
    };

    let isFriend = callerProfile.friends.find(func(f) { f == friend });
    switch (isFriend) {
      case (null) { Runtime.trap("Bukan teman") };
      case (?_) {};
    };

    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("Tidak ada profil") };
      case (?profile) {
        let friendsArr = profile.friends.filter(func(f) { f != friend });
        profiles.add(
          caller,
          {
            name = profile.name;
            photo = profile.photo;
            bio = profile.bio;
            friends = friendsArr;
          },
        );
      };
    };

    switch (profiles.get(friend)) {
      case (null) {};
      case (?profile) {
        let friendsArr = profile.friends.filter(func(f) { f != caller });
        profiles.add(
          friend,
          {
            name = profile.name;
            photo = profile.photo;
            bio = profile.bio;
            friends = friendsArr;
          },
        );
      };
    };
  };
};
