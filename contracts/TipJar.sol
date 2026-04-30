// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract TipJar {
    address public owner;

    struct Tip {
        address sender;
        uint256 amount;
        string message;
        uint256 timestamp;
    }

    Tip[] private tips;

    event TipReceived(address indexed sender, uint256 amount, string message, uint256 timestamp);
    event Withdrawn(address indexed owner, uint256 amount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this function");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    /// @notice Send a tip with an optional message
    /// @param _message An optional message to include with the tip
    function sendTip(string calldata _message) external payable {
        require(msg.value > 0, "Tip must be greater than 0");

        tips.push(Tip({
            sender: msg.sender,
            amount: msg.value,
            message: _message,
            timestamp: block.timestamp
        }));

        emit TipReceived(msg.sender, msg.value, _message, block.timestamp);
    }

    /// @notice Get all tips received
    /// @return An array of all tips
    function getTips() external view returns (Tip[] memory) {
        return tips;
    }

    /// @notice Get total ETH held in the contract
    /// @return The contract balance in wei
    function getTotalTips() external view returns (uint256) {
        return address(this).balance;
    }

    /// @notice Withdraw all ETH from the contract (owner only)
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");

        (bool success, ) = payable(owner).call{value: balance}("");
        require(success, "Withdrawal failed");

        emit Withdrawn(owner, balance);
    }
}
