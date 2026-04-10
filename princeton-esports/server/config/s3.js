const AWS = require('aws-sdk');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

const BUCKET = process.env.AWS_S3_BUCKET || 'princeton-esports-uploads';

const uploadToS3 = async (fileBuffer, key, contentType) => {
  const params = {
    Bucket: BUCKET,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType,
    ACL: 'public-read'
  };
  const result = await s3.upload(params).promise();
  return result.Location;
};

module.exports = { s3, BUCKET, uploadToS3 };
