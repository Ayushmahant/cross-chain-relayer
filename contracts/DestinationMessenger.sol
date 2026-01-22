// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract DestinationMessenger {
    struct Message {
        uint256 nonce;
        uint32 sourceChainId;
        address sourceAddress;
        bytes message;
    }

    mapping(uint256 => bool) public processedNonces;
    Message[] public receivedMessages;

    event MessageProcessed(
        uint256 indexed nonce,
        uint32 indexed sourceChainId,
        address indexed sourceAddress
    );

    function handleMessage(
        uint256 nonce,
        uint32 sourceChainId,
        address sourceAddress,
        bytes calldata message
    ) external {
        require(!processedNonces[nonce], "Message already processed");

        processedNonces[nonce] = true;

        receivedMessages.push(
            Message(nonce, sourceChainId, sourceAddress, message)
        );

        emit MessageProcessed(nonce, sourceChainId, sourceAddress);
    }
}
