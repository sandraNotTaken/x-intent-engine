// SPDX-License-Identifier: MIT
pragma solidity 0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface IDEXRouter {
    function swapExactTokensForTokens(
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        address to,
        uint deadline
    ) external returns (uint[] memory amounts);
}

contract IntentVault is Ownable {
    address public executor;
    address public dexRouter;

    event SwapExecuted(
        address indexed tokenIn,
        address indexed tokenOut,
        uint amountIn,
        uint amountOutMin,
        uint amountReceived
    );
    event Withdraw(address indexed token, address indexed to, uint amount);
    event ExecutorUpdated(address indexed oldExecutor, address indexed newExecutor);
    event DexRouterUpdated(address indexed oldRouter, address indexed newRouter);

    modifier onlyExecutor() {
        require(msg.sender == executor, "IntentVault: caller is not the executor");
        _;
    }

    constructor(address _executor, address _dexRouter) Ownable(msg.sender) {
        require(_executor != address(0), "IntentVault: executor is zero address");
        require(_dexRouter != address(0), "IntentVault: dexRouter is zero address");
        executor = _executor;
        dexRouter = _dexRouter;
    }

    function setExecutor(address _executor) external onlyOwner {
        require(_executor != address(0), "IntentVault: executor is zero address");
        emit ExecutorUpdated(executor, _executor);
        executor = _executor;
    }

    function setDexRouter(address _dexRouter) external onlyOwner {
        require(_dexRouter != address(0), "IntentVault: dexRouter is zero address");
        emit DexRouterUpdated(dexRouter, _dexRouter);
        dexRouter = _dexRouter;
    }

    function executeSwap(
        address tokenIn,
        address tokenOut,
        uint amountIn,
        uint amountOutMin,
        address[] calldata path,
        uint deadline
    ) external onlyExecutor returns (uint[] memory amounts) {
        require(path.length >= 2, "IntentVault: invalid swap path");
        require(path[0] == tokenIn, "IntentVault: path must start with tokenIn");
        require(path[path.length - 1] == tokenOut, "IntentVault: path must end with tokenOut");

        // Approve DEX router to spend tokenIn
        IERC20(tokenIn).approve(dexRouter, amountIn);

        // Execute the swap
        amounts = IDEXRouter(dexRouter).swapExactTokensForTokens(
            amountIn,
            amountOutMin,
            path,
            address(this),
            deadline
        );

        emit SwapExecuted(tokenIn, tokenOut, amountIn, amountOutMin, amounts[amounts.length - 1]);
        return amounts;
    }

    function withdraw(address token, address to, uint amount) external onlyOwner {
        require(to != address(0), "IntentVault: withdraw to zero address");
        if (token == address(0)) {
            // Withdraw native token
            (bool success, ) = to.call{value: amount}("");
            require(success, "IntentVault: native withdraw failed");
        } else {
            // Withdraw ERC20 token
            bool success = IERC20(token).transfer(to, amount);
            require(success, "IntentVault: token transfer failed");
        }
        emit Withdraw(token, to, amount);
    }

    // Allow contract to receive native token (needed for wraps/unwraps or withdrawals)
    receive() external payable {}
}
