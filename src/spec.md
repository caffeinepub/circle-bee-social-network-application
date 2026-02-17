# Circle Bee - Social Network Application

## Overview
Circle Bee is a social networking application that allows users to connect, share content, and interact with friends through posts and comments.

## Core Features

### User Profiles
- Users can create and edit personal profiles
- Profile includes photo, bio, and friends list
- Users can view their own profile and other users' profiles

### Friend System
- Users can send friend requests to other users
- Users can accept or decline incoming friend requests
- Users can view their friends list
- Users can unfriend existing friends

### Content Sharing
- Users can create posts with text content
- Users can create posts with photos
- Users can view all their own posts
- Posts display author information and timestamp

### Comments
- Users can comment on any post
- Comments display author information and timestamp
- Users can view all comments on a post

### News Feed
- Main feed displays posts from friends only
- Posts are ordered by most recent first
- Feed updates when new posts are created by friends

## Backend Data Storage
- User profiles (name, bio, profile photo, friends list)
- Friend requests (sender, receiver, status)
- Posts (author, content, photo, timestamp)
- Comments (author, post reference, content, timestamp)

## Backend Operations
- Create and update user profiles
- Send, accept, and decline friend requests
- Create posts and comments
- Retrieve news feed for authenticated user
- Retrieve user's own posts and profile data

## Design Requirements
- Modern UI design
- Color scheme: yellow, orange, and black for main elements (navbar, buttons, headers)
- Indonesian language for all interface text
- Responsive design for mobile and desktop

## Authentication
- Users must be authenticated to access the application
- Each user has a unique identity for posts, comments, and friend relationships
