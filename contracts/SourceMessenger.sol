// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract SourceMessenger {
    uint256 public nonce;

    event MessageDispatched(
        uint256 indexed nonce,
        uint32 indexed destinationChainId,
        address indexed destinationAddress,
        bytes message
    );

    function dispatchMessage(
        uint32 destinationChainId,
        address destinationAddress,
        bytes calldata message
    ) external {
        nonce += 1;

        emit MessageDispatched(
            nonce,
            destinationChainId,
            destinationAddress,
            message
        );
    }
}
