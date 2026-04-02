-- Darely Database Seed Data
-- Sample dares for all three modes

-- Chill mode dares (relaxed, low-pressure)
INSERT INTO dares (text, detail_text, mode, category) VALUES
('Take 5 deep breaths', 'Breathe in for 4 counts, hold for 4, breathe out for 4. It sounds small, but it changes how you feel.', 'chill', 'Mindfulness'),
('Stretch for 2 minutes', 'Just your arms, neck, or legs. Whatever feels tight. Your body will thank you.', 'chill', 'Physical'),
('Drink a full glass of water', 'Not coffee. Not soda. Just water. Hydration is underrated.', 'chill', 'Health'),
('Look out a window for 60 seconds', 'No phone. Just look. Notice something you haven''t noticed before.', 'chill', 'Mindfulness'),
('Write down one thing you''re grateful for', 'It doesn''t have to be deep. Could be your coffee. Could be your bed. Just one thing.', 'chill', 'Reflection'),
('Listen to one full song without multitasking', 'Pick a song you love. Just listen. No scrolling, no working, no distractions.', 'chill', 'Mindfulness'),
('Tidy one small space', 'Your desk. Your nightstand. One drawer. Just one small thing.', 'chill', 'Productivity'),
('Step outside for 3 minutes', 'Feel the air. Notice the temperature. You don''t have to go anywhere.', 'chill', 'Physical'),
('Close your eyes and count to 30', 'That''s it. Just 30 seconds of nothing. You deserve the pause.', 'chill', 'Mindfulness'),
('Smile at yourself in the mirror', 'Weird? Maybe. Worth it? Definitely.', 'chill', 'Self-care');

-- Chaos mode dares (spontaneous, energetic)
INSERT INTO dares (text, detail_text, mode, category) VALUES
('Text a random contact "hey"', 'Don''t overthink it. Just pick someone and send it. See what happens.', 'chaos', 'Social'),
('Do 10 jumping jacks right now', 'Yes, right now. Wherever you are. Get your heart pumping.', 'chaos', 'Physical'),
('Spin around 5 times', 'Like you''re a kid again. Embrace the dizziness.', 'chaos', 'Physical'),
('Send a voice message instead of a text', 'To anyone. About anything. Just use your actual voice.', 'chaos', 'Social'),
('Wear something backwards for 10 minutes', 'Shirt, hat, jacket. Whatever. Own it.', 'chaos', 'Fun'),
('Dance to one song at full volume', 'No one''s watching. Or maybe they are. Who cares? Dance.', 'chaos', 'Physical'),
('Take a selfie with a weird face', 'The weirder the better. Bonus points if you send it to someone.', 'chaos', 'Fun'),
('Rearrange something on your desk', 'Move your mouse to the other side. Flip your keyboard. Chaos.', 'chaos', 'Fun'),
('Say "yes" to the next thing someone asks you', 'Within reason. But say yes. See where it goes.', 'chaos', 'Social'),
('Walk backwards for 30 seconds', 'Carefully. But do it. Feel the weirdness.', 'chaos', 'Physical');

-- Wholesome mode dares (kind, community-focused)
INSERT INTO dares (text, detail_text, mode, category) VALUES
('Compliment someone', 'Mean it. Tell them something specific you appreciate about them.', 'wholesome', 'Social'),
('Send a thank you message', 'To anyone who helped you recently. Even if it was small. Let them know.', 'wholesome', 'Social'),
('Hold the door for someone', 'And smile when you do it. Small gestures matter.', 'wholesome', 'Kindness'),
('Tell someone you''re proud of them', 'Friend, family, coworker. Anyone. They probably need to hear it.', 'wholesome', 'Social'),
('Leave a positive review for a local business', 'That coffee shop. That bookstore. They''ll appreciate it more than you know.', 'wholesome', 'Community'),
('Text someone you haven''t talked to in a while', 'Just to check in. No agenda. Just "thinking of you."', 'wholesome', 'Social'),
('Pick up one piece of litter', 'Just one. Make your corner of the world a tiny bit better.', 'wholesome', 'Community'),
('Share something that made you smile today', 'With anyone. Spread the good vibes.', 'wholesome', 'Social'),
('Offer to help someone with something', 'Anything. Big or small. Just offer.', 'wholesome', 'Kindness'),
('Write a kind note and leave it somewhere', 'On a mirror, in a book, on a coworker''s desk. Brighten someone''s day.', 'wholesome', 'Kindness');
