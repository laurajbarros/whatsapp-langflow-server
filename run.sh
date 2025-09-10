docker run --rm \
    --name nodeapp \
    --env-file .env \
    --network whatsapp-langflow \
    -p 3000:3000 \
    whatsapp-node-server