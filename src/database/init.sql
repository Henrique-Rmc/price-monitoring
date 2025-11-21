CREATE TABLE IF NOT EXISTS posts (
    number INTEGER,
    text TEXT,
    channel TEXT,
    PRIMARY KEY (number, channel)
);

CREATE INDEX IF NOT EXISTS idx_posts_number 
    ON posts(number);

CREATE INDEX IF NOT EXISTS idx_posts_channel 
    ON posts(channel);
